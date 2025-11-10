var currentSampleGroupId = '';

JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/services/all'), callbackForGetTests);
$('#allSampleGroupTable').empty();
var innerHtml = '';
$.each(recordList, function(i,val){
    innerHtml += '<tr>' + 
    '<td class="itemNum"><a href="javascript:void(0);" class="selectSampleGroupBtn" id="' + val.id + '">' + val.name + '</a></td>' +
    '<td>' + val.shortCode + '</td>' + 
    '<td>' + val.description + '</td>'; 
}); 
$('#allSampleGroupTable').append(innerHtml);
JSUTIL.reinitializeDataTable();

$(document).ready(function(){
    $('.select2').select2();
    $('#allSampleGroupPanel').show();
    if(companySetting.includes('multiple_samples_per_request')){
        $('#newSampleLayoutInput').show();
        $('#editSampleLayoutInput').show();
    }else{
        $('#newSampleLayoutInput').hide();
        $('#editSampleLayoutInput').hide();
    }
    $('.newSampleGroupBtn').on('click', function(){
        $('#allSampleGroupPanel').hide();
        $('#editSampleGroupPanel').hide();
        $('#newSampleGroupPanel').show();
    });
    $('#allSampleGroupTable').on('click', '.selectSampleGroupBtn', function() {
        var currentId = $(this).attr('id');
        currentSampleGroupId = currentId;
        $.each(recordList, function (i, val) {
            if (currentId.indexOf(val.id) >= 0) {
                console.log(val);
                $('#editSampleGroupTitle').text(val.name);
                $('.editGroupInput[name="Name"]').val(val.name);
                $('.editGroupInput[name="Description"]').val(val.description);
                $('.editGroupInput[name="ShortCode"]').val(val.shortCode);
                $('.editGroupInput[name="SequenceFormat"]').val(val.sequenceFormat);
                if(val.defaultTests != "") {
                    JSUTIL.setSelect2MultiValues(val.defaultTests, '.editGroupInput[name="DefaultTests"]');
                } else {
                    $('.editGroupInput[name="DefaultTests"]').val([]).trigger('change');
                }
                if(val.layout != ''){
                    $('.editGroupInput[name="Layout.Id"]').val(val.layout.id);
                    $('.editGroupInput[name="Layout.Id"]').parent().find('.selectSearchInputAutoComplete').val(val.layout.name);
                }
                if(val.sampleLayout != ''){
                    $('.editGroupInput[name="SampleLayout.Id"]').val(val.sampleLayout.id);
                    $('.editGroupInput[name="SampleLayout.Id"]').parent().find('.selectSearchInputAutoComplete').val(val.sampleLayout.name);
                }
                $('#editSampleGroupId').val(val.id);
                return;
            }
        })
        $('#allSampleGroupPanel').hide();
        $('#editSampleGroupPanel').show();
    });
}); 
function callbackForGetTests(response){
    $('#newSampleTestInput, #editSampleTestInput').empty();
    var innerHtml = '<option value="">--none--</option>';
    $.each(response, function (i, val){
        innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
    });
    $('#newSampleTestInput, #editSampleTestInput').append(innerHtml);
}