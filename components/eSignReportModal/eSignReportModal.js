$(document).ready(function(){
    if(companySetting.includes('FDA CFR Part-11')){
        $('#showVerficationRowBtn').show();
        $('#eSignReportCompleBtn').hide();
    } else{
        $('#showVerficationRowBtn').hide();
    }
    $("#closeESignReportModal").click(function () {
        $('#eSignReportModal').modal('hide');
        $("#eSignReportModal").find("input, textarea").val("");
        $("#eSignReportPasswordFieldRow").hide();
        $('#addESignatureDetailsRow').show();
        if(companySetting.includes('FDA CFR Part-11')){
            $('#showVerficationRowBtn').show();
            $('#eSignReportCompleBtn').hide();
        } else{
            $('#showVerficationRowBtn').hide();
        }
    });
    $('#eSignReportModal').on('shown.bs.modal', function () {
        // Clear previous location data
        $('#locationInput').val('').attr('placeholder', '');
        
        // Automatically detect location
        detectUserLocation();
    });
    $('#showVerficationRowBtn').on('click', function(){
        $('#eSignReportCompleBtn').show();
        $('#eSignReportPasswordFieldRow').show();
        $('#addESignatureDetailsRow').hide();
        $(this).hide();
    });
    $('#eSignReportCompleBtn').on('click', function(){
        var userName = $('.eSignUserName').first().val().trim();
        if (!userName) {
            return;
        }
        var jsObj = JSUTIL.buildFormDataJSON('eSignReportInput');
        // var postUrl = ('/document/sign_uploaded_file');
        var postUrl = ('/document/sign_uploaded_file_onedrive');
        JSUTIL.callAJAXPost(postUrl, JSON.stringify(jsObj), callbackAfterCompleteEsignSigning);
    });
});
function detectUserLocation() {
    const locationInput = $('#locationInput');
    if (!navigator.geolocation) {
        console.error('Geolocation is not supported by this browser.');
        return;
    }
    locationInput.attr('placeholder', 'Detecting your location...');
    navigator.geolocation.getCurrentPosition(
        function(position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const accuracy = position.coords.accuracy;
            
            console.log('Location detected:', { latitude, longitude, accuracy });
            reverseGeocode(latitude, longitude)
                .then(address => {
                    locationInput.val(address);
                    locationInput.attr('placeholder', '');
                })
                .catch(error => {
                    const coordsString = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
                    locationInput.val(coordsString);
                    locationInput.attr('placeholder', '');
                });
        },
        function(error) {
            let errorMessage = 'Unable to detect location. ';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += 'Location access denied by user.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += 'Location information unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage += 'Location request timed out.';
                    break;
                default:
                    errorMessage += 'Unknown error occurred.';
                    break;
            }
            
            locationInput.attr('placeholder', 'Please enter location manually');
            console.error('Geolocation error:', error);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 
        }
    );
}
async function reverseGeocode(lat, lon) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
            {
                headers: {
                    'User-Agent': 'EquipmentManagementApp/1.0'
                }
            }
        );
        
        if (!response.ok) {
            throw new Error('Geocoding request failed');
        }
        
        const data = await response.json();
        
        if (data && data.display_name) {
            const address = data.address;
            let formattedAddress = '';
            
            if (address) {
                const parts = [];
                if (address.house_number) parts.push(address.house_number);
                if (address.road) parts.push(address.road);
                if (address.neighbourhood || address.suburb) parts.push(address.neighbourhood || address.suburb);
                if (address.city || address.town || address.village) parts.push(address.city || address.town || address.village);
                if (address.state) parts.push(address.state);
                if (address.country) parts.push(address.country);
                formattedAddress = parts.join(', ');
            }
            return formattedAddress || data.display_name;
        } else {
            throw new Error('No address found');
        }
    } catch (error) {
        console.error('Reverse geocoding error:', error);
        throw error;
    }
}
function callbackAfterCompleteEsignSigning(response){
    console.log(response);
        JSUTIL.callAJAXFormPost('eSignedReportUploadForm', function(response){
            var statusObj = {
            requestStatus: "QC Complete"
        };
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/LabSampleRequest/update/'+ currentRequestId), JSON.stringify(statusObj), function(response){
            console.log(response);
            location.reload();
        });
    });
}