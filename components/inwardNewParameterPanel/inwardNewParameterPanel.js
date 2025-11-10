$(document).ready(function(){
    $('#createRequestLineItemBtn').on('click', function() {
        JSUTIL.startSpinner();
        $('#newRequestLineItemForm').attr('action', '/lb/create_requestlineitem_json?id=' + currentRequestId);
        JSUTIL.callAJAXFormPost('newRequestLineItemForm', callbackAfterCreateRequestLineItem);
    });
    $('#parameterSelectList').on('change', function() {
        var currentId = $(this).val();
        if(currentId != null && currentId != '') {
            $.each(serviceParamList, function(i, val) {
                if(currentId.indexOf(val.id) >= 0) {
                    $('#parameterPriceInput').val(val.price);
                    $('#parameterSamplingMethod').val(val.samplingMethod);
                    $('#parameterSpecification').val(val.specification);
                    $('#parameterNumberOfReadings').val(val.numberOfReadings);
                    return;
                }
            });
            var getUrl = JSUTIL.getUrl('/lb/services/parameter_testmethods?id=' + currentId);
            JSUTIL.callAJAXGet(getUrl, getTestMethodCallback);
        }
    });
});
function callbackAfterCreateRequestLineItem(response){
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function getTestMethodCallback(response) {
    $("#parameterSamplingMethod").empty();
    $("#parameterSamplingMethod").append('<option value="">--none--</option>');
    var innerHtml = '';
    $.each(response, function(i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
    });
    $("#parameterSamplingMethod").append(innerHtml);
}